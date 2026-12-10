using DAL.DTO.Dictionary;
using DAL.Services;
using linguaflux.Server.Identity.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.JsonPatch;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace linguaflux.Server.Controllers
{
    [Route("api/dictionaries")]
    [ApiController]
    public class DictionaryController : ControllerBase
    {
        private AuthService _authorizationService;
        private DictionaryService _dictionaryService;

        public DictionaryController(
            DictionaryService dictionaryService,
            AuthService authorizationService)
        {
            _dictionaryService = dictionaryService;
            _authorizationService = authorizationService;
        }

        [Authorize]
        [HttpPost("copy/{id:int}")]
        public async Task<IActionResult> CopyDictionary(
            [FromRoute] int id,
            CancellationToken cancellationToken)
        {
            // TODO: implement copy dictionary feature
            return NotFound();
        }

        [Authorize]
        [HttpGet("count")]
        public async Task<int> Count(CancellationToken cancellationToken)
        {
            return await _dictionaryService.CountAsync(cancellationToken);
        }

        [HttpGet("publicCount")]
        public async Task<int> CountOfPublic(CancellationToken cancellationToken)
        {
            return await _dictionaryService.PublicCountAsync(cancellationToken);
        }

        [Authorize]
        [HttpPost]
        public async Task<IActionResult> Create(
            [FromBody] CreateDictionaryDto dto,
            CancellationToken cancellationToken)
        {
            var authorId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (authorId is null)
                return Unauthorized();

            var dictionaryDto = await _dictionaryService.CreateDictionaryAsync(dto, authorId, cancellationToken);
            if (dictionaryDto is not null)
                return Created($"/api/dictionary/{dictionaryDto.Id}", dictionaryDto);
            else
                return BadRequest();
        }

        [Authorize]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(
            [FromRoute] int id,
            CancellationToken cancellationToken)
        {
            var isOwner = await _authorizationService.CheckDictionaryOwnerAsync(
                User, id, "DictionaryOwner",
                cancellationToken);

            if (!isOwner)
                return Forbid();

            await _dictionaryService.DeleteDictionaryAsync(id, cancellationToken);

            return NoContent();
        }

        [Authorize]
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] int? page, [FromQuery] int? size,
            CancellationToken cancellationToken)
        {
            if (!page.HasValue || !size.HasValue)
                page = size = null;

            var dictionaryDtos = await _dictionaryService
                .GetDictionariesAsync(page, size, cancellationToken);

            return Ok(dictionaryDtos);
        }

        [HttpGet("public")]
        public async Task<IActionResult> GetAllPublic(
            [FromQuery] int? page, [FromQuery] int? size,
            CancellationToken cancellationToken)
        {
            if (!page.HasValue || !size.HasValue)
                page = size = null;

            var dictionaryDtos = await _dictionaryService
                .GetPublicDictionariesAsync(page, size, cancellationToken);

            return Ok(dictionaryDtos);
        }

        [Authorize]
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(
            [FromRoute] int id,
            CancellationToken cancellationToken)
        {
            var dictionaryDto = await _dictionaryService.GetDictionaryAsync(id, cancellationToken);

            if (dictionaryDto is null)
                return NotFoundDictionary(id);

            return Ok(dictionaryDto);
        }

        [Authorize]
        [HttpPost("dictionarySubscribersCount/{id:int}")]
        public async Task<IActionResult> GetDictionarySubscribersCount(
            [FromRoute] int id,
            CancellationToken cancellationToken)
        {
            if (!await CheckOwner(id, cancellationToken))
                return BadRequest();

            int res = await _dictionaryService.GetSubscribersCountAsync(id, cancellationToken);

            return Ok(res);
        }

        [Authorize]
        [HttpGet("{id:int}/notes")]
        public async Task<GetNotesDto> GetNotes(
            [FromRoute] int id,
            CancellationToken cancellationToken)
        {
            return await _dictionaryService.GetNotesAsync(id, cancellationToken);
        }

        [Authorize]
        [HttpGet("{id:int}/terms")]
        public async Task<List<GetTermDto>> GetTerms(
            [FromRoute] int id,
            CancellationToken cancellationToken)
        {
            return await _dictionaryService.GetTermsAsync(id, cancellationToken);
        }

        [Authorize]
        [HttpPatch("{id:int}")]
        public async Task<IActionResult> Patch(
            [FromRoute] int id, [FromBody] JsonPatchDocument<PatchDictionaryDto> patchDoc,
            CancellationToken cancellationToken)
        {
            if (!await CheckOwner(id, cancellationToken))
                return Forbid();

            await _dictionaryService.PatchDictionaryAsync(id, patchDoc, cancellationToken);
            return NoContent();
        }

        [Authorize]
        [HttpPut("{id:int}/notes")]
        public async Task<IActionResult> SetNotes(
            [FromRoute] int id, [FromBody] PutNotesDto dto,
            CancellationToken cancellationToken)
        {
            if (!await CheckOwner(id, cancellationToken))
                return Forbid();

            await _dictionaryService.SetNotesAsync(id, dto, cancellationToken);
            return NoContent();
        }

        [Authorize]
        [HttpPost("subscribe/{id:int}")]
        public async Task<IActionResult> SubscribeOnDictionary(
            [FromRoute] int id,
            CancellationToken cancellationToken)
        {
            if (await _dictionaryService.SubscribeOnDictionaryAsync(id, cancellationToken))
                return Ok();
            else
                return BadRequest();
        }

        [Authorize]
        [HttpPost("unsubscribe/{id:int}")]
        public async Task<IActionResult> UnsubscribeFromDictionary(
            [FromRoute] int id,
            CancellationToken cancellationToken)
        {
            if (await _dictionaryService.UnsubscribeFromDictionaryAsync(id, cancellationToken))
                return Ok();
            else
                return BadRequest();
        }

        private async Task<bool> CheckOwner(int id, CancellationToken cancellationToken)
        {
            return await _authorizationService.CheckDictionaryOwnerAsync(
                User, id, "DictionaryOwner", cancellationToken);
        }

        private IActionResult NotFoundDictionary(int id) =>
            NotFound(new ProblemDetails
            {
                Title = "Dictionary not found",
                Detail = $"Dictionary with id {id} does not exist",
                Status = StatusCodes.Status404NotFound
            });
    }
}