using DAL.DTO.UserData;
using DAL.Models;

namespace DAL.Repositories
{
    public class UserDataRepository
    {
        private readonly GenericRepository<UserData, string> _genericRepo;

        public UserDataRepository(AppDbContext db)
        {
            _genericRepo = new GenericRepository<UserData, string>(db);
        }

        public Task<UserData?> GetUserDataAsync(string id) => _genericRepo.GetByIdAsync(id);
        public Task<List<UserData>> GetAllUserDataAsync() => _genericRepo.GetAllAsync();
        public Task<UserData?> AddUserDataAsync(UserData userData) => _genericRepo.AddAsync(userData);
        public Task<bool> UpdateUserDataAsync(UserData userData) => _genericRepo.UpdateAsync(userData);
        public Task<bool> PatchUserDataAsync(string id, PatchUserDataDto dto) => _genericRepo.PatchAsync(id, dto);
        public Task<bool> DeleteUserDataAsync(string id) => _genericRepo.DeleteAsync(id);
    }
}
