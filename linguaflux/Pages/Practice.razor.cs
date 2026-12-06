using linguaflux.Models.Terms;
using linguaflux.Services;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;

namespace linguaflux.Pages;

public partial class Practice
{
    private const string GateStageKey = "__gate_stage";

    private const string GateUnlockKey = "__gate_unlock_utc";

    private string correctScrambled = "";

    private TermCard? currentCard;

    private Models.Dictionary? currentDictionary;

    private string feedbackMessage = "";

    private int hintLevel;

    private bool isFreePracticeMode;

    private bool isRevealed;

    private bool lastTermCorrect;

    private string manualInput = "";

    private PracticeMode mode;

    private List<string> multipleChoiceOptions = new();

    private List<TermCard> pairCards = new();

    private List<string> scrambledOptions = new();

    private Dictionary<string, string> selectedAttributes = new();

    private int sessionCount;

    [Parameter]
    public Guid DictionaryId { get; set; }

    private int MasteredCount =>
        pairCards.Count(c => c.Status is CardStatus.Mastered or CardStatus.Archived);
    private int TotalCount => pairCards.Count;

    protected override async Task OnInitializedAsync()
    {
        await Storage.LoadAsync();
        currentDictionary = Storage.Data.Dictionaries.FirstOrDefault(p => p.Id == DictionaryId);
        pairCards = Storage.Data.Cards.Where(c => c.DictionaryId == DictionaryId).ToList();
        LoadNextCard();
    }

    private void ApplyTimeGateLogic(TermCard card, bool isSuccess, bool usedNativeCrutch)
    {
        var now = DateTime.UtcNow;
        int stage = GetGateStage(card);
        DateTime unlockTime = GetGateUnlockTime(card);

        if (!isSuccess || usedNativeCrutch)
        {
            card.Attributes[GateStageKey] = "0";
            card.Attributes[GateUnlockKey] = now.ToString("O");
            if (card.Status is CardStatus.Mastered or CardStatus.Archived)
                card.Status = CardStatus.Learning;

            return;
        }

        if (stage == 0)
        {
            card.Attributes[GateStageKey] = "1";
            card.Attributes[GateUnlockKey] = now.AddHours(24).ToString("O");
            if (card.Status == CardStatus.Mastered)
                card.Status = CardStatus.Learning;
        }
        else if (stage == 1 && now >= unlockTime)
        {
            card.Attributes[GateStageKey] = "2";
            card.Attributes[GateUnlockKey] = now.AddDays(7).ToString("O");
            if (card.Status == CardStatus.Mastered)
                card.Status = CardStatus.Learning;
        }
        else if (stage == 2 && now >= unlockTime)
        {
            card.Attributes[GateStageKey] = "3";
            card.Status = CardStatus.Mastered;
        }
        else
        {
            if (card.Status == CardStatus.Mastered && stage < 3)
                card.Status = CardStatus.Learning;
        }
    }

    private async Task ArchiveCurrentCard()
    {
        if (currentCard == null)
            return;

        currentCard.Status = CardStatus.Archived;
        await Storage.SaveAsync();
        LoadNextCard();
    }

    private bool AreAllTestableAttributesFilled()
    {
        foreach (var rule in GetActiveTestableRules())
        {
            if (!selectedAttributes.TryGetValue(rule.Name, out var val) || string.IsNullOrWhiteSpace(val))
                return false;
        }
        return true;
    }

    private string BuildFeedback(bool termOk, bool isAccentOnly, bool attrOk, List<string> failedAttrs, string? typed = null)
    {
        if (!termOk)
            return typed != null ? $"❌ Wrong (you typed: {typed})" : "❌ Wrong";
        if (!attrOk)
            return $"⚠️ Word is right, but check: {string.Join(", ", failedAttrs)}";
        if (isAccentOnly)
            return "⚠️ Correct, but watch the diacritics";

        return "✅ Spot on!";
    }

    private async Task CompleteSelfGrade(bool knew)
    {
        await FinishCard(knew, knew);
        LoadNextCard();
    }

    private void EnableEndlessPractice()
    {
        isFreePracticeMode = true;
        LoadNextCard();
    }

    private async Task FinishCard(bool termOk, bool attrOk)
    {
        if (currentCard == null)
            return;

        lastTermCorrect = termOk && attrOk;
        bool usedNativeCrutch = hintLevel >= 2 || (hintLevel == 1
            && string.IsNullOrWhiteSpace(currentCard.Definition));

        Trainer.ProcessAnswer(currentCard, termOk, attrOk, usedNativeCrutch);
        ApplyTimeGateLogic(currentCard, lastTermCorrect, usedNativeCrutch);

        sessionCount++;
        isRevealed = true;
        await Storage.SaveAsync();
    }

    private IEnumerable<AttributeRule> GetActiveTestableRules()
    {
        if (currentDictionary == null || currentCard == null)
            return Enumerable.Empty<AttributeRule>();

        return currentDictionary.AttributeRules.Where(r =>
            r.IsTestable &&
            !r.Name.StartsWith("__") &&
            currentCard.Attributes.TryGetValue(r.Name, out var val) && !string.IsNullOrWhiteSpace(val));
    }

    private string GetAttributeInput(string ruleName)
        => selectedAttributes.TryGetValue(ruleName, out var val) ? val : "";

    private int GetGateStage(TermCard card)
    {
        if (card.Attributes.TryGetValue(GateStageKey, out var val) && int.TryParse(val, out var stage))
            return stage;

        return card.Status == CardStatus.Mastered ? 3 : 0;
    }

    private DateTime GetGateUnlockTime(TermCard card)
    {
        if (card.Attributes.TryGetValue(GateUnlockKey, out var val)
            && DateTime.TryParse(val, null, System.Globalization.DateTimeStyles.RoundtripKind, out var dt))
            return dt;

        return DateTime.MinValue;
    }

    private string GetModeLabel() => mode switch
    {
        PracticeMode.Scrambled => "🧩 Anagram",
        PracticeMode.SelfGrade => "🧠 Self-Check",
        PracticeMode.ManualInput => "⌨️ Type Answer",
        PracticeMode.LetterCheck => "🎯 Choose Target",
        _ => ""
    };

    private string GetTimeGateStatus(TermCard card)
    {
        int stage = GetGateStage(card);
        var unlock = GetGateUnlockTime(card);
        var now = DateTime.UtcNow;

        if (card.Status is CardStatus.Mastered or CardStatus.Archived || stage >= 3)
            return "🏆 Long-termed";

        if (stage == 0)
            return "🌱 Acquaintancing";

        if (now < unlock)
        {
            var left = unlock - now;
            string timeStr = left.TotalHours >= 24 ? $"{(int)left.TotalDays}d" : $"{Math.Max(1, (int)left.TotalHours)}h";

            return $"⏳ Locked ({timeStr} left)";
        }

        return stage == 1 ? "🔓 24h Check Ready" : "🔓 7d Final Check";
    }

    private async Task HandleEnter(KeyboardEventArgs e)
    {
        if (e.Key == "Enter" && !string.IsNullOrWhiteSpace(manualInput) && AreAllTestableAttributesFilled())
            await SubmitManual();
    }

    private void LoadNextCard()
    {
        isRevealed = false;
        hintLevel = 0;
        manualInput = "";
        selectedAttributes.Clear();
        feedbackMessage = "";

        currentCard = SelectNextCardWithTimeGate();
        if (currentCard == null)
            return;

        if (isFreePracticeMode)
        {
            mode = Random.Shared.NextDouble() < 0.7 ? PracticeMode.ManualInput : PracticeMode.LetterCheck;
        }
        else
        {
            mode = Trainer.GetMode(currentCard);
        }

        if (mode == PracticeMode.Scrambled)
        {
            scrambledOptions = Trainer.GenerateScrambledOptions(currentCard.Target);
            var cleanTarget = new string(currentCard.Target.Trim().ToLowerInvariant().OrderBy(c => c).ToArray());
            correctScrambled = scrambledOptions.FirstOrDefault(
                o => new string(o.Trim().ToLowerInvariant().OrderBy(c => c).ToArray()) == cleanTarget)
                ?? scrambledOptions.First();
        }
        else if (mode == PracticeMode.LetterCheck)
        {
            PrepareMultipleChoice(currentCard);
        }
    }

    private void PrepareMultipleChoice(TermCard targetCard)
    {
        var distractors = pairCards
            .Where(c => c.Id != targetCard.Id && !string.IsNullOrWhiteSpace(c.Target))
            .Select(c => c.Target)
            .Distinct()
            .OrderBy(_ => Random.Shared.Next())
            .Take(3)
            .ToList();

        distractors.Add(targetCard.Target);
        multipleChoiceOptions = distractors.OrderBy(_ => Random.Shared.Next()).ToList();
    }

    private void RevealForSelfGrade()
    {
        isRevealed = true;
        lastTermCorrect = true;
        feedbackMessage = "Did you recall the target word & attributes?";
    }

    private TermCard? SelectNextCardWithTimeGate()
    {
        if (!pairCards.Any())
            return null;

        if (isFreePracticeMode)
        {
            var pool = pairCards.Where(c => c != currentCard).ToList();
            if (!pool.Any()) pool = pairCards;

            return pool
                .OrderBy(c => GetGateUnlockTime(c))
                .ThenBy(_ => Random.Shared.Next())
                .First();
        }

        var active = pairCards.Where(c => c.Status != CardStatus.Archived).ToList();
        if (!active.Any())
            return null;

        var now = DateTime.UtcNow;

        var crutchCards = active.Where(c => GetGateStage(c) == 0 && c.Score < 50 && c != currentCard).ToList();
        if (crutchCards.Any() && Random.Shared.NextDouble() < 0.45)
            return crutchCards[Random.Shared.Next(crutchCards.Count)];

        var unlockedForPromotion = active.Where(c =>
            c.Status != CardStatus.Mastered &&
            GetGateStage(c) > 0 &&
            GetGateUnlockTime(c) <= now &&
            c != currentCard).ToList();

        if (unlockedForPromotion.Any() && Random.Shared.NextDouble() < 0.65)
            return unlockedForPromotion[Random.Shared.Next(unlockedForPromotion.Count)];

        return Trainer.GetNextCard(active);
    }

    private void ShowNextHint()
    {
        if (string.IsNullOrWhiteSpace(currentCard?.Definition))
            hintLevel = 2;
        else
            hintLevel++;
    }

    private async Task SubmitManual()
    {
        if (currentCard == null || currentDictionary == null || string.IsNullOrWhiteSpace(manualInput))
            return;

        var (isExact, isAccentOnly) = Trainer.CheckManualInput(manualInput, currentCard.Target);
        bool termOk = isExact || isAccentOnly;
        var (attrOk, failedAttrs) = ValidateAttributes();

        feedbackMessage = BuildFeedback(termOk, isAccentOnly, attrOk, failedAttrs, manualInput);
        await FinishCard(termOk, attrOk);
    }

    private async Task SubmitMultipleChoice(string chosen)
    {
        if (currentCard == null)
            return;

        bool termOk = string.Equals(chosen, currentCard.Target, StringComparison.OrdinalIgnoreCase);
        var (attrOk, failedAttrs) = ValidateAttributes();

        feedbackMessage = BuildFeedback(termOk, false, attrOk, failedAttrs);
        await FinishCard(termOk, attrOk);
    }

    private async Task SubmitScrambled(string chosen)
    {
        bool termOk = chosen == correctScrambled;
        var (attrOk, failedAttrs) = ValidateAttributes();

        feedbackMessage = BuildFeedback(termOk, false, attrOk, failedAttrs);
        await FinishCard(termOk, attrOk);
    }

    private (bool AllOk, List<string> FailedNames) ValidateAttributes()
    {
        var failed = new List<string>();
        if (currentCard == null)
            return (true, failed);

        foreach (var rule in GetActiveTestableRules())
        {
            var expected = currentCard.Attributes[rule.Name].Trim();
            selectedAttributes.TryGetValue(rule.Name, out var actual);
            if (!string.Equals(expected, actual?.Trim(), StringComparison.OrdinalIgnoreCase))
            {
                failed.Add(rule.Name);
            }
        }

        return (failed.Count == 0, failed);
    }
}