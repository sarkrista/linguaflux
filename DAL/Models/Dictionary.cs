using System.ComponentModel.DataAnnotations;

namespace DAL.Models
{
    public class Dictionary
    {
        [Key]
        public int Id { get; set; }
        public required string AuthorId { get; set; } // IdentityUserId

        public required string Name { get; set; }
        public required string TargetLanguage { get; set; }
        public required bool IsPublic { get; set; }
        public required List<Term> Terms { get; set; }
    }
}
