using DAL.Models.Domain;
using linguaflux.Server.Identity.Authorization.Requirements;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace linguaflux.Server.Identity.Authorization.Handlers
{
    public class DictionaryOwnerHandler
        : AuthorizationHandler<DictionaryOwnerRequirement, Dictionary>
    {
        protected override Task HandleRequirementAsync(
            AuthorizationHandlerContext context,
            DictionaryOwnerRequirement requirement,
            Dictionary dictionary)
        {
            var userId = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (dictionary.AuthorId == userId)
            {
                context.Succeed(requirement);
            }

            return Task.CompletedTask;
        }
    }
}