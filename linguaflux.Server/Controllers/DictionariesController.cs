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
        private DictionaryService _dictionaryService;
        private AuthService _authorizationService;

        public DictionaryController(
            DictionaryService dictionaryService,
            AuthService authorizationService)
        {
            _dictionaryService = dictionaryService;
            _authorizationService = authorizationService;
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

        [HttpGet("publicCount")]
        public async Task<int> CountOfPublic(CancellationToken cancellationToken)
        {
            return await _dictionaryService.PublicCount(cancellationToken);
        }

        [Authorize]
        [HttpGet("count")]
        public async Task<int> Count(CancellationToken cancellationToken)
        {
            return await _dictionaryService.Count(cancellationToken);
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
        [HttpGet("{id:int}/terms")]
        public async Task<List<GetTermDto>> GetTerms(
            [FromRoute] int id,
            CancellationToken cancellationToken)
        {
            return await _dictionaryService.GetTermsAsync(id, cancellationToken);
        }

        // TODO: add dictionary operations:
        // - public dictionary
        // - hide dictionary
        // - subscribe on public origin
        // - unsubscribe from public origin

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
