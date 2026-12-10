using AutoMapper;
using DAL.DTO.Dictionary;
using DAL.Models.Domain;

namespace linguaflux.Server.MappingProfiles
{
    public class DictionaryMappingProfile : Profile
    {
        public DictionaryMappingProfile()
        {
            CreateMap<PatchDictionaryDto, Dictionary>().ReverseMap();

            CreateMap<Dictionary, GetDictionaryDto>()
                .ForMember(
                    d => d.CountOfTerms,
                    o => o.MapFrom(s => s.Terms.Count)
                )
                .ForMember(
                    d => d.Created,
                    o => o.MapFrom(s => s.Created.Ticks)
                )
                .ForMember(
                    d => d.Updated,
                    o => o.MapFrom(s => s.Updated.Ticks)
                )
                .ForMember(
                    d => d.AuthorName,
                    o => o.MapFrom(s => s.Author.UserName)
                );

            CreateMap<CreateDictionaryDto, Dictionary>()
                .ForMember(
                    d => d.Created,
                    o => o.MapFrom(_ => DateTime.UtcNow)
                )
                .ForMember(
                    d => d.Updated,
                    o => o.MapFrom(_ => DateTime.UtcNow)
                );
        }
    }
}