namespace linguaflux.Models.Words;

public class WordCard
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid PairId { get; set; }

    public string Target { get; set; } = "";
    public string Bridge { get; set; } = "";
    public string Native { get; set; } = "";
    public string? Definition { get; set; }
    public string? Note { get; set; }

    public Dictionary<string, string> Attributes { get; set; } = new();

    public CardStatus Status { get; set; } = CardStatus.New;
    public int Score { get; set; } = 0;
    public DateTime? LastSeen { get; set; }
    public int ErrorCount { get; set; } = 0;
}
