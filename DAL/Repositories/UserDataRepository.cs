using AutoMapper;
using DAL.Models.Domain;

namespace DAL.Repositories
{
    public class UserDataRepository
    {
        private readonly GenericRepository<UserData, string> _genericRepo;

        public UserDataRepository(AppDbContext db, IMapper mapper)
        {
            _genericRepo = new GenericRepository<UserData, string>(db, mapper);
        }

        #region Generic repo implementation
        public async Task<UserData?> AddUserDataAsync(UserData userData, CancellationToken cancellationToken) =>
            await _genericRepo.AddAsync(userData, cancellationToken);
        public async Task SaveAsync(CancellationToken cancellationToken) =>
            await _genericRepo.SaveAsync(cancellationToken);
        #endregion
    }
}
