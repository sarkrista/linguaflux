using linguaflux.Components.Popups;
using linguaflux.Models.Terms;
using linguaflux.Services;
using Microsoft.AspNetCore.Components;

namespace linguaflux.Pages;

public partial class Dictionary
{
    private Models.Dictionary? dictionary;

    private List<TermCard> dictionaryTerms = new();

    private string jsonInput = "";

    private string newAttrName = "";

    private bool newAttrTestable = true;

    private bool showImport = false;

    [Parameter]
    public Guid DictionaryId { get; set; }

    protected override async Task OnInitializedAsync()
    {
        await Storage.LoadAsync();
        dictionary = Storage.Data.Dictionaries.FirstOrDefault(p => p.Id == DictionaryId);
        RefreshList();
    }

    private async Task AddAttributeRule()
    {
        if (dictionary == null || string.IsNullOrWhiteSpace(newAttrName))
            return;

        var trimmed = newAttrName.Trim();
        if (!dictionary.AttributeRules.Any(r => r.Name.Equals(trimmed, StringComparison.OrdinalIgnoreCase)))
        {
            dictionary.AttributeRules.Add(new AttributeRule
            {
                Name = trimmed,
                IsTestable = newAttrTestable
            });
            await SaveChanges();
        }

        newAttrName = "";
    }

    private async Task AddNewTerm()
    {
        var newCard = new TermCard
        {
            Id = Guid.NewGuid(),
            DictionaryId = DictionaryId,
            Target = "",
            Bridge = "",
            Native = "",
            Attributes = new Dictionary<string, string>()
        };

        Storage.Data.Cards.Add(newCard);
        await SaveChanges();
        RefreshList();
    }

    private async Task DeleteCard(TermCard card)
    {
        var parameters = new Dictionary<string, object>
        {
            { "CancelBtnText", "Cancel" },
            { "ConfirmBtnText", "Remove" },
            { "IsConfirmationDanger", true }
        };

        bool confirmed = await PopupService.ShowAsync<ConfirmationPopup, bool>(parameters);
        if (!confirmed)
            return;

        Storage.Data.Cards.Remove(card);
        await SaveChanges();
        RefreshList();
    }

    private string GetAttr(TermCard card, string attrName)
    {
        if (card.Attributes != null && card.Attributes.TryGetValue(attrName, out var val))
            return val;

        return "";
    }

    private async Task ImportJson()
    {
        if (string.IsNullOrWhiteSpace(jsonInput))
        {
            ToastService.Warning("The field is empty. Paste JSON.");
            return;
        }

        try
        {
            int startIndex = jsonInput.IndexOf('[');
            int endIndex = jsonInput.LastIndexOf(']');

            if (startIndex == -1 || endIndex == -1 || endIndex <= startIndex)
            {
                ToastService.Error("No JSON array found (expected format [...]).");
                return;
            }

            string cleanJson = jsonInput.Substring(startIndex, endIndex - startIndex + 1);

            var options = new System.Text.Json.JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            };

            var imported = System.Text.Json.JsonSerializer.Deserialize<List<TermCard>>(cleanJson, options);

            if (imported != null && imported.Count > 0)
            {
                foreach (var c in imported)
                {
                    c.Id = Guid.NewGuid();
                    c.DictionaryId = DictionaryId;
                    c.Attributes ??= new Dictionary<string, string>();
                }

                Storage.Data.Cards.AddRange(imported);
                await Storage.SaveAsync();
                RefreshList();

                ToastService.Success($"Terms imported: {imported.Count}");
                showImport = false;
                jsonInput = "";
            }
            else
            {
                ToastService.Warning("Terms list is empty in JSON.");
            }
        }
        catch (System.Text.Json.JsonException ex)
        {
            ToastService.Error($"JSON syntax error: {ex.Message}");
        }
        catch (Exception ex)
        {
            ToastService.Error($"Failed to load terms: {ex.Message}");
        }
    }

    private async Task OpenSchemaTipPopup()
    {
        var sampleJson = """
        [
          {
            "Target": "pomme",
            "Bridge": "Apfel",
            "Native": "apple",
            "Definition": "Fruit comestible à peau lisse",
            "Note": "Feminine (la pomme)",
            "Attributes": {
              "Gender": "la",
              "Transcript": "[pɔm]"
            }
          },
          {
            "Target": "livre",
            "Bridge": "Buch",
            "Native": "book",
            "Attributes": {
              "Gender": "le",
              "Transcript": "[livʁ]"
            }
          }
        ]
        """;

        RenderFragment content = builder =>
        {
            builder.OpenElement(0, "p");
            builder.AddContent(1, "Copy this JSON array template and fill it with your terms (Id and progress stats are generated automatically):");
            builder.CloseElement();

            builder.OpenElement(2, "pre");
            builder.OpenElement(3, "code");
            builder.AddContent(4, sampleJson);
            builder.CloseElement();
            builder.CloseElement();
        };

        var parameters = new Dictionary<string, object>
        {
            { "Title", "JSON Import Sample" },
            { "ChildContent", content }
        };

        await PopupService.ShowAsync<AlertPopup, bool>(parameters);
    }

    private void RefreshList() =>
        dictionaryTerms = Storage.Data.Cards.Where(c => c.DictionaryId == DictionaryId).ToList();

    private async Task RemoveAttributeRule(AttributeRule rule)
    {
        if (dictionary == null)
            return;

        dictionary.AttributeRules.Remove(rule);
        await SaveChanges();
    }

    private async Task SaveChanges() => await Storage.SaveAsync();

    private async Task SetAttribute(TermCard card, string attrName, string? value)
    {
        card.Attributes ??= new Dictionary<string, string>();

        if (string.IsNullOrWhiteSpace(value))
            card.Attributes.Remove(attrName);
        else
            card.Attributes[attrName] = value;

        await SaveChanges();
    }

    private async Task ToggleRuleTestable(AttributeRule rule)
    {
        rule.IsTestable = !rule.IsTestable;
        await SaveChanges();
    }
}