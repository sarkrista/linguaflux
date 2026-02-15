using DAL.Enums;
using DAL.Models;

namespace DAL.DTO.Dictionary
{
    public class PatchDictionaryDto
    {
        public string? Name { get; set; }
        public Languages? TargetLanguage { get; set; }
        public bool? IsPublic { get; set; }
        public int? Progress { get; set; }

        public List<Term>? Terms { get; set; }
    }
}
