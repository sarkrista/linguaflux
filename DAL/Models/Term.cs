using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DAL.Models
{
    public class Term
    {
        [Key]
        public int Id { get; set; }

        [ForeignKey(nameof(Dictionary))]
        public required int DictionaryId { get; set; }

        public required string Value { get; set; }
        public required string Definition { get; set; }
        public string? Example { get; set; }
    }
}
