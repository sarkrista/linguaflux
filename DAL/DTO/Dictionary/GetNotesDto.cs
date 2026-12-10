using DAL.Models.Domain;

namespace DAL.DTO.Dictionary
{
    public class GetNotesDto
    {
        public string? Content { get; set; }

        public GetNotesDto() { }

        public GetNotesDto(Note? notes)
        {
            Content = notes?.Content;
        }
    }
}
