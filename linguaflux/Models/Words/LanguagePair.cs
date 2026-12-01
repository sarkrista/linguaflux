namespace linguaflux.Models.Words;

public class LanguagePair
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string TargetLang { get; set; }
    public string BridgeLang { get; set; }
    public string NativeLang { get; set; }

    public List<AttributeRule> AttributeRules { get; set; } = new();
}
