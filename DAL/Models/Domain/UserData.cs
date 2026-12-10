using System.ComponentModel.DataAnnotations;

namespace DAL.Models.Domain
{
    public class UserData
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        public required string IdentityUserId { get; set; }
        public required IEnumerable<Dictionary> Dictionaries { get; set; }
    }
}
