using DAL.Models.Domain;

namespace DAL.Models
{
    public class UserDictionarySubscription
    {
        public string UserId { get; set; }
        public int DictionaryId { get; set; }
        public Dictionary Dictionary { get; set; }

        public bool IsAvailable { get; set; }
    }
}
