namespace linguaflux.Models.Terms;

public class AttributeRule
{
    public bool IsTestable { get; set; }
    public string Name { get; set; }
    public List<string>? Options { get; set; }
    public bool ShowOnFront { get; set; }
}