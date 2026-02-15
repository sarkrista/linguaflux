using DAL.Repositories;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace linguaflux.Server.Identity.Services
{
    public class AuthService
    {
        private readonly IAuthorizationService _auth;
        private readonly DictionaryRepository _dictionaryRepo;

        public AuthService(
            IAuthorizationService auth,
            DictionaryRepository dictionaryRepo)
        {
            _auth = auth;
            _dictionaryRepo = dictionaryRepo;
        }

        public async Task<bool> CheckDictionaryOwnerAsync(
            ClaimsPrincipal User,
            int dictionaryId,
            string policy,
            CancellationToken cancellationToken
            )
        {
            var dictionary = await _dictionaryRepo.GetDictionaryAsync(dictionaryId, cancellationToken);

            return (await _auth.AuthorizeAsync(User, dictionary, policy)).Succeeded;
        }
    }
}
