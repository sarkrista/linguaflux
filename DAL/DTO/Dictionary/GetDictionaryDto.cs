using DAL.Models;

namespace DAL.DTO.Dictionary
{
    public class GetDictionaryDto
    {
        public required string AuthorName { get; set; }
        public required string Name { get; set; }
        public required string TargetLanguage { get; set; }
        public required bool IsPublic { get; set; }
        public required List<Term> Terms { get; set; }
    }
}
