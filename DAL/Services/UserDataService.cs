using DAL.DTO.User;
using DAL.DTO.UserData;
using DAL.Models;
using DAL.Repositories;

namespace DAL.Services
{
    public class UserDataService
    {
        private readonly UserDataRepository _repo;

        public UserDataService(UserDataRepository repo)
        {
            _repo = repo;
        }

        public async Task<GetUserDataDto> GetAsync(string id)
        {
            var userData = await _repo.GetUserDataAsync(id);

            return new GetUserDataDto()
            {
                // ...
            };
        }

        public async Task<IEnumerable<GetUserDataDto>> GetAllAsync()
        {
            var users = await _repo.GetAllUserDataAsync();
            var userDtos = new List<GetUserDataDto>();

            foreach (var user in users)
            {
                userDtos.Add(new GetUserDataDto()
                {
                    // ...
                });
            }

            return userDtos;
        }

        public async Task<bool> CreateAsync(string userId)
        {
            var res = await _repo.AddUserDataAsync(new UserData()
            {
                IdentityUserId = userId,
                Dictionaries = new List<Dictionary>()
            });

            return res is not null;
        }

        public async Task<bool> PatchAsync(string id, PatchUserDataDto dto)
        {
            return await _repo.PatchUserDataAsync(id, dto);
        }

        public async Task<bool> DeleteAsync(string id)
        {
            return await _repo.DeleteUserDataAsync(id);
        }
    }
}
