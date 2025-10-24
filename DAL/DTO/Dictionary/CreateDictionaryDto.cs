namespace DAL.DTO.Dictionary
{
    public class CreateDictionaryDto
    {
        public required string Name { get; set; }
        public required string TargetLanguage { get; set; }
    }
}
