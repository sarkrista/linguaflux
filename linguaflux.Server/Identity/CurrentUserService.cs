using DAL.Interfaces;

namespace linguaflux.Server.Identity
{
    public class CurrentUserService : ICurrentUserService
    {
        public string? UserName { get; set; }

        public CurrentUserService(IHttpContextAccessor accessor)
        {
            UserName = accessor.HttpContext?
                .User?
                .Identity?
                .Name;
        }
    }
}
