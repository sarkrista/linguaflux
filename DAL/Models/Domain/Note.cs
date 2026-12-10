namespace DAL.Models.Domain
{
    public class Note
    {
        public required string UserId { get; set; }
        public required int DictionaryId { get; set; }
        public required Dictionary Dictionary { get; set; }

        public required string Content { get; set; }
    }
}
