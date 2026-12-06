using linguaflux.Models.Terms;
using System.Globalization;
using System.Text;

namespace linguaflux;

public enum PracticeMode
{
    Scrambled,
    SelfGrade,
    ManualInput,
    LetterCheck
}

public class TrainerService
{
    private const int ActivePoolSize = 15;
    private const int CooldownCount = 4;
    private readonly Queue<Guid> _recentCardIds = new();

    public (bool IsExact, bool IsAccentOnlyError) CheckManualInput(string userInput, string targetTerm)
    {
        var u = userInput.Trim().ToLowerInvariant();
        var t = targetTerm.Trim().ToLowerInvariant();

        if (u == t)
            return (true, false);

        if (RemoveDiacritics(u) == RemoveDiacritics(t))
            return (false, true);

        return (false, false);
    }

    public List<string> GenerateScrambledOptions(string targetTerm)
    {
        var clean = targetTerm.Trim().ToLowerInvariant();
        var options = new HashSet<string> { ShuffleString(clean) };
        const string traps = "aeéèioulnrst";

        while (options.Count < 4)
        {
            var chars = clean.ToCharArray().ToList();
            if (chars.Count > 0)
                chars[Random.Shared.Next(chars.Count)] = traps[Random.Shared.Next(traps.Length)];
            chars.Add(traps[Random.Shared.Next(traps.Length)]);

            options.Add(ShuffleString(new string(chars.ToArray())));
        }

        return options.OrderBy(_ => Random.Shared.Next()).ToList();
    }

    public PracticeMode GetMode(TermCard card)
    {
        if (card.Status == CardStatus.Mastered)
            return PracticeMode.LetterCheck;
        if (card.Score <= 25)
            return PracticeMode.Scrambled;
        if (card.Score <= 55)
            return PracticeMode.SelfGrade;

        return PracticeMode.ManualInput;
    }

    public TermCard? GetNextCard(List<TermCard> allPairCards)
    {
        var active = allPairCards.Where(c => c.Status == CardStatus.Active).ToList();

        if (active.Count < ActivePoolSize)
        {
            var needed = ActivePoolSize - active.Count;
            var newCards = allPairCards.Where(c => c.Status == CardStatus.New).Take(needed).ToList();
            foreach (var c in newCards)
            {
                c.Status = CardStatus.Active;
                active.Add(c);
            }
        }

        var mastered = allPairCards.Where(c => c.Status == CardStatus.Mastered).ToList();
        if (mastered.Any() && Random.Shared.NextDouble() < 0.10)
        {
            var checkCard = mastered[Random.Shared.Next(mastered.Count)];
            TrackRecent(checkCard.Id);

            return checkCard;
        }

        if (!active.Any())
            return mastered.FirstOrDefault();

        var candidates = active.Count > CooldownCount
            ? active.Where(c => !_recentCardIds.Contains(c.Id)).ToList()
            : active;

        if (!candidates.Any()) candidates = active;

        var weighted = candidates.Select(c =>
        {
            var mins = c.LastSeen.HasValue ? (DateTime.UtcNow - c.LastSeen.Value).TotalMinutes : 60;
            var weight = Math.Max(5, (100 - c.Score) + Math.Min(mins, 120));
            return (Card: c, Weight: weight);
        }).ToList();

        var totalWeight = weighted.Sum(x => x.Weight);
        var roll = Random.Shared.NextDouble() * totalWeight;
        double current = 0;

        foreach (var item in weighted)
        {
            current += item.Weight;
            if (roll <= current)
            {
                TrackRecent(item.Card.Id);
                return item.Card;
            }
        }

        return candidates.First();
    }

    public void ProcessAnswer(TermCard card, bool isTermCorrect, bool isAttributeCorrect, bool usedHint)
    {
        card.LastSeen = DateTime.UtcNow;

        if (!isTermCorrect)
        {
            card.Score = Math.Max(0, card.Score - 25);
            card.ErrorCount++;
            if (card.Status == CardStatus.Mastered)
            {
                card.Status = CardStatus.Active;
                card.Score = 60;
            }

            return;
        }

        if (!isAttributeCorrect)
            return;

        int gain = usedHint ? 5 : (card.Score < 60 ? 20 : 15);
        card.Score = Math.Min(100, card.Score + gain);

        if (card.Score >= 85 && card.Status == CardStatus.Active)
            card.Status = CardStatus.Mastered;
    }

    private static string RemoveDiacritics(string text)
    {
        var normalized = text.Normalize(NormalizationForm.FormD);
        var sb = new StringBuilder();
        foreach (var c in normalized)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark)
                sb.Append(c);
        }
        return sb.ToString().Normalize(NormalizationForm.FormC);
    }

    private static string ShuffleString(string s)
    {
        var array = s.ToCharArray();
        Random.Shared.Shuffle(array);

        return new string(array);
    }

    private void TrackRecent(Guid id)
    {
        _recentCardIds.Enqueue(id);
        while (_recentCardIds.Count > CooldownCount)
            _recentCardIds.Dequeue();
    }
}