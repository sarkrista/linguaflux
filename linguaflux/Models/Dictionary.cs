using linguaflux.Models.Terms;

namespace linguaflux.Models;

public class Dictionary
{
    public List<AttributeRule> AttributeRules { get; set; } = new();
    public string BridgeLang { get; set; }
    public Guid Id { get; set; } = Guid.NewGuid();

    public string Name { get; set; } = "New Dictionary";

    public string NativeLang { get; set; }
    public string TargetLang { get; set; }
}