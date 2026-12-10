using DAL.Models.Domain;
using System.Diagnostics.CodeAnalysis;

namespace DAL.DTO.Dictionary
{
    public class GetTermDto
    {
        public required string Value { get; set; }
        public required string Definition { get; set; }
        public string? Example { get; set; }
        public string? Translation { get; set; }

        public GetTermDto() { }

        [SetsRequiredMembers]
        public GetTermDto(Term term)
        {
            Value = term.Value;
            Definition = term.Definition;
            Example = term.Example;
            Translation = term.Translation;
        }
    }
}
