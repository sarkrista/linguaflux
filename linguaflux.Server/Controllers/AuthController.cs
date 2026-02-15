using DAL.DTO.User;
using DAL.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace linguaflux.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly UserDataService _userDataService;
        private readonly UserManager<IdentityUser> _userManager;
        private readonly SignInManager<IdentityUser> _signInManager;

        public AuthController(UserManager<IdentityUser> userManager,
                              SignInManager<IdentityUser> signInManager,
                              UserDataService userDataService)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _userDataService = userDataService;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(
            [FromBody] RegisterUserDto dto,
            CancellationToken cancellationToken)
        {
            var identityUser = new IdentityUser()
            {
                UserName = dto.UserName,
                Email = dto.Email
            };

            var result = await _userManager.CreateAsync(identityUser, dto.Password);
            if (!result.Succeeded)
                return BadRequest(new ProblemDetails
                {
                    Title = "Registration failed",
                    Status = StatusCodes.Status400BadRequest,
                    Extensions =
                    {
                        ["errors"] = result.Errors.Select(e => e.Description),
                        ["errorCode"] = "REGISTRATION_FAILED"
                    }
                });

            var userData = await _userDataService
                .CreateUserDataAsync(identityUser.Id, cancellationToken);

            if (userData is null)
                return StatusCode(500, new ProblemDetails
                {
                    Title = "User data creation failed",
                    Status = 500,
                    Extensions =
                    {
                        ["errorCode"] = "USER_DATA_FAILED"
                    }
                });

            SetAuthCookie(identityUser);

            return Ok(new GetUserDataDto()
            {
                UserName = identityUser.UserName,
                Email = identityUser.Email
            });
        }

        [HttpPost("login")]
        public async Task<IActionResult> LogIn([FromBody] LoginUserDto dto)
        {
            var identityUser = await _userManager.FindByEmailAsync(dto.Email);
            if (identityUser == null)
                return Unauthorized(new ProblemDetails
                {
                    Title = "Invalid credentials",
                    Status = 401,
                    Extensions =
                    {
                        ["errorCode"] = "INVALID_CREDENTIALS"
                    }
                });

            var result = await _signInManager.CheckPasswordSignInAsync(identityUser, dto.Password, false);
            if (!result.Succeeded)
                return Unauthorized(new ProblemDetails
                {
                    Title = "Invalid credentials",
                    Status = 401,
                    Extensions =
                    {
                        ["errorCode"] = "INVALID_CREDENTIALS"
                    }
                });

            SetAuthCookie(identityUser);

            return Ok(new GetUserDataDto()
            {
                UserName = identityUser.UserName,
                Email = identityUser.Email
            });
        }

        [HttpGet("me")]
        [Authorize]
        public async Task<IActionResult> GetCurrentUser()
        {
            var user = await _userManager.GetUserAsync(User);
            if (user == null)
                return Unauthorized(new ProblemDetails
                {
                    Title = "User not authenticated",
                    Status = 401
                });

            return Ok(new GetUserDataDto()
            {
                UserName = user.UserName,
                Email = user.Email
            });
        }

        [HttpPost("logout")]
        [Authorize]
        public async Task<IActionResult> LogOut()
        {
            if (Request.Cookies["access_token"] != null)
            {
                Response.Cookies.Delete("access_token");
            }

            return Ok();
        }

        // TODO: implement token refresh feature

        private void SetAuthCookie(IdentityUser user)
        {
            var token = GenerateToken(user);

            Response.Cookies.Append(
                "access_token",
                new JwtSecurityTokenHandler().WriteToken(token),
                new CookieOptions
                {
                    HttpOnly = true,
                    Secure = true,
                    SameSite = SameSiteMode.Strict,
                    Expires = DateTime.UtcNow.AddMinutes(15)
                });
        }

        private JwtSecurityToken GenerateToken(IdentityUser user)
        {
            var claims = new[]
            {
                new Claim(ClaimTypes.Name, user.UserName),
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.Sub, user.Id),
                new Claim(JwtRegisteredClaimNames.Email, user.Email)
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(
                Environment.GetEnvironmentVariable("JWT_SECRET")));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                claims: claims,
                expires: DateTime.UtcNow.AddHours(1),
                signingCredentials: creds
            );

            return token;
        }
    }
}
