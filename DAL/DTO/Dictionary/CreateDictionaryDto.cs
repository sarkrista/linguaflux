using DAL.Enums;

namespace DAL.DTO.Dictionary
{
    public class CreateDictionaryDto
    {
        public required string Name { get; set; }
        public required bool IsPublic { get; set; }
        public Languages? TargetLanguage { get; set; }
        public int? Origin { get; set; }
    }
}
