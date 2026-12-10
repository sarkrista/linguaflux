using DAL.Enums;

namespace DAL.DTO.Dictionary
{
    public class GetDictionaryDto
    {
        public required int Id { get; set; }
        public string? AuthorName { get; set; }
        public required string Name { get; set; }
        public Languages? TargetLanguage { get; set; }
        public required bool IsPublic { get; set; }
        public bool? IsSubscribed { get; set; }
        public required long Created { get; set; }
        public required long Updated { get; set; }
        public required int Progress { get; set; }
        public int? Origin { get; set; }
        public int? CountOfTerms { get; set; }
    }
}
