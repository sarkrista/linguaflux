using DAL.Models.Domain;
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

        public async Task<UserData?> CreateUserDataAsync(
            string userId,
            CancellationToken cancellationToken)
        {
            var res = await _repo.AddUserDataAsync(new UserData()
            {
                IdentityUserId = userId,
                Dictionaries = new List<Dictionary>()
            }, cancellationToken);

            await _repo.SaveAsync(cancellationToken);

            return res;
        }
    }
}
