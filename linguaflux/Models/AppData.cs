using linguaflux.Models.Terms;

namespace linguaflux.Models;

public class AppData
{
    public List<TermCard> Cards { get; set; } = new();
    public List<Dictionary> Dictionaries { get; set; } = new();
}