using linguaflux.Models.Words;

namespace linguaflux.Models;

public class AppData
{
    public List<LanguagePair> Pairs { get; set; } = new();
    public List<WordCard> Cards { get; set; } = new();
}
