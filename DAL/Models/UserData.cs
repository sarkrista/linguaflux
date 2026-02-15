using System.ComponentModel.DataAnnotations;

namespace DAL.Models
{
    public class UserData
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        public required string IdentityUserId { get; set; }
        public required IEnumerable<Dictionary> Dictionaries { get; set; }
    }
}
