using DAL.DTO.Dictionary;
using DAL.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace linguaflux.Server.Controllers
{
    [Route("api/dictionaries")]
    [ApiController]
    public class DictionaryController : ControllerBase
    {
        private DictionaryService _dictionaryService;

        public DictionaryController(DictionaryService dictionaryService)
        {
            _dictionaryService = dictionaryService;
        }

        [Authorize]
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById([FromRoute] int id)
        {
            var res = await _dictionaryService.GetAsync(id);

            if (res is null)
                return NotFound();

            return Ok(res);
        }

        [Authorize]
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var res = await _dictionaryService.GetAllAsync();

            if (res is null)
                return NotFound();

            if (res.Count() == 0)
                return NoContent();

            return Ok(res);
        }

        [Authorize]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateDictionaryDto dto)
        {
            var authorId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var res = await _dictionaryService.CreateAsync(dto, authorId);
            if (res)
                return Created();
            else
                return BadRequest();
        }

        [Authorize]
        [HttpPatch("{id:int}")]
        public async Task<IActionResult> Patch([FromRoute] int id, [FromBody] PatchDictionaryDto dto)
        {
            var res = await _dictionaryService.PatchAsync(id, dto);

            if (res)
                return NoContent();
            else
                return BadRequest();
        }

        [Authorize]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete([FromRoute] int id)
        {
            var res = await _dictionaryService.DeleteAsync(id);

            return NoContent();
        }
    }
}
