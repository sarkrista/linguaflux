namespace linguaflux.Models.Terms;

public class TermCard
{
    public Dictionary<string, string> Attributes { get; set; } = new();
    public string Bridge { get; set; } = "";
    public string? Definition { get; set; }
    public Guid DictionaryId { get; set; }
    public int ErrorCount { get; set; } = 0;
    public Guid Id { get; set; } = Guid.NewGuid();
    public DateTime? LastSeen { get; set; }
    public string Native { get; set; } = "";
    public string? Note { get; set; }
    public int Score { get; set; } = 0;
    public CardStatus Status { get; set; } = CardStatus.New;
    public string Target { get; set; } = "";
}