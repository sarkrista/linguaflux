namespace linguaflux.Models.Words;

public class AttributeRule
{
    public string Name { get; set; }
    public bool IsTestable { get; set; }
    public bool ShowOnFront { get; set; }
    public List<string>? Options { get; set; }
}