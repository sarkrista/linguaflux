using System.ComponentModel.DataAnnotations.Schema;

namespace DAL.Models.Domain
{
    public class Term
    {
        public int Id { get; set; }

        [ForeignKey(nameof(Dictionary))]
        public required int DictionaryId { get; set; }
        public Dictionary Dictionary { get; set; }

        public required string Value { get; set; }
        public required string Definition { get; set; }
        public string? Example { get; set; }
        public string? Translation { get; set; }

    }
}
