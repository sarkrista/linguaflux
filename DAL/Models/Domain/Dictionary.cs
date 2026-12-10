using DAL.Enums;
using DAL.Models;
using DAL.Interfaces;
using System.ComponentModel.DataAnnotations;

namespace DAL.Models.Domain
{
    public class Dictionary : IUpdateable
    {
        [Key]
        public int Id { get; set; }
        public required string AuthorId { get; set; } // IdentityUserId
        public required User Author { get; set; }

        public required DateTime Created { get; set; } = DateTime.UtcNow;
        public required DateTime Updated { get; set; } = DateTime.UtcNow;

        public required string Name { get; set; }
        public Languages? TargetLanguage { get; set; }
        public required bool IsPublic { get; set; }
        public required int Progress { get; set; }
        public required List<Term> Terms { get; set; }
        public Note? Notes { get; set; }

        public ICollection<UserDictionarySubscription> UserDictionarySubscriptions { get; set; }

        [Obsolete]
        public int? Origin { get; set; }
    }
}
