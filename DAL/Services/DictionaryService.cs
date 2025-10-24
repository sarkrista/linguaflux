using DAL.DTO.Dictionary;
using DAL.Interfaces;
using DAL.Models;
using DAL.Repositories;

namespace DAL.Services
{
    public class DictionaryService
    {
        private readonly DictionaryRepository _repo;
        private readonly ICurrentUserService _currentUser;

        public DictionaryService(DictionaryRepository repo,
                                 ICurrentUserService currentUser)
        {
            _repo = repo;
            _currentUser = currentUser;
        }

        public async Task<GetDictionaryDto?> GetAsync(int id)
        {
            var dictionary = await _repo.GetDictionaryAsync(id);

            if (dictionary is null)
                return null;

            return new GetDictionaryDto()
            {
                Name = dictionary.Name,
                Terms = dictionary.Terms,
                TargetLanguage = dictionary.TargetLanguage,
                IsPublic = dictionary.IsPublic,
                AuthorName = _currentUser.UserName
            };
        }

        public async Task<IEnumerable<GetDictionaryDto>> GetAllAsync()
        {
            var users = await _repo.GetAllDictionaryAsync();
            var userDtos = new List<GetDictionaryDto>();

            foreach (var user in users)
            {
                userDtos.Add(new GetDictionaryDto()
                {
                    Name = user.Name,
                    AuthorName = user.AuthorId,
                    IsPublic = user.IsPublic,
                    TargetLanguage = user.TargetLanguage,
                    Terms = user.Terms
                });
            }

            return userDtos;
        }

        public async Task<bool> CreateAsync(CreateDictionaryDto dto, string authorId)
        {
            var res = await _repo.AddDictionaryAsync(new Dictionary()
            {
                Name = dto.Name,
                TargetLanguage = dto.TargetLanguage,
                AuthorId = authorId,
                Terms = new List<Term>(),
                IsPublic = false
            });

            return res is not null;
        }

        public async Task<bool> PatchAsync(int id, PatchDictionaryDto dto)
        {
            return await _repo.PatchDictionaryAsync(id, dto);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repo.DeleteDictionaryAsync(id);
        }
    }
}
