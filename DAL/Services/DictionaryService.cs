using AutoMapper;
using DAL.DTO.Dictionary;
using DAL.Interfaces;
using DAL.Models;
using DAL.Repositories;
using Microsoft.AspNetCore.JsonPatch;

namespace DAL.Services
{
    public class DictionaryService
    {
        private readonly DictionaryRepository _repo;
        private readonly IUserService _userService;
        private readonly IMapper _mapper;

        public DictionaryService(
            DictionaryRepository repo,
            IUserService currentUser,
            IMapper mapper)
        {
            _repo = repo;
            _userService = currentUser;
            _mapper = mapper;
        }

        #region Dictionary data
        public async Task<GetDictionaryDto?> GetDictionaryAsync(
          int id, CancellationToken cancellationToken)
        {

            var dictionary = await _repo.GetDictionaryAsync(
                _userService.CurrentUserId, id, cancellationToken);

            if (dictionary is null)
                return null;

            return dictionary;
        }

        public async Task<IEnumerable<GetDictionaryDto>> GetDictionariesAsync(
            int? page, int? size, CancellationToken cancellationToken)
        {
            List<GetDictionaryDto> dictionariesDtos;

            if (page.HasValue && size.HasValue)
                dictionariesDtos = await _repo.GetDictionariesAsync(
                    _userService.CurrentUserId, page.Value, size.Value, cancellationToken);
            else
                dictionariesDtos = await _repo.GetDictionariesAsync(_userService.CurrentUserId, cancellationToken);

            return dictionariesDtos;
        }

        public async Task<IEnumerable<GetDictionaryDto>> GetPublicDictionariesAsync(
            int? page, int? size, CancellationToken cancellationToken)
        {
            List<GetDictionaryDto> publicDictionariesDtos;

            if (page.HasValue && size.HasValue)
                publicDictionariesDtos = await _repo.GetPublicDictionariesAsync(
                    page.Value, size.Value, cancellationToken);
            else
                publicDictionariesDtos = await _repo.GetPublicDictionariesAsync(cancellationToken);

            return publicDictionariesDtos;
        }

        public async Task<GetDictionaryDto?> CreateDictionaryAsync(
            CreateDictionaryDto dto,
            string authorId,
            CancellationToken cancellationToken)
        {
            var dictionary = _mapper.Map<Dictionary>(dto);
            dictionary.AuthorId = authorId;

            var res = await _repo.AddDictionaryAsync(
                dictionary, authorId, cancellationToken);

            await _repo.SaveAsync(cancellationToken);

            if (res is null)
                return null;

            return _mapper.Map<GetDictionaryDto>(res);
        }

        public async Task PatchDictionaryAsync(
            int id, JsonPatchDocument<PatchDictionaryDto> patchDoc,
            CancellationToken cancellationToken)
        {
            await _repo.PatchDictionaryAsync(id, patchDoc, cancellationToken);
            await _repo.SaveAsync(cancellationToken);
        }

        public async Task DeleteDictionaryAsync(
            int id, CancellationToken cancellationToken)
        {
            // TODO: check permissions using UserDictionary author

            await _repo.DeleteDictionaryAsync(id, cancellationToken);
            await _repo.SaveAsync(cancellationToken);
        }

        public async Task<int> Count(CancellationToken cancellationToken)
        {
            return await _repo.GetCountOfDictionaries(_userService.CurrentUserId, cancellationToken);
        }

        public async Task<int> PublicCount(CancellationToken cancellationToken)
        {
            return await _repo.GetCountOfPublicDictionaries(cancellationToken);
        }

        #endregion

        #region Terms
        public async Task<List<GetTermDto>> GetTermsAsync(
            int dictionaryId, CancellationToken cancellationToken)
        {
            var terms = await _repo.GetTermsAsync(_userService.CurrentUserId, dictionaryId, cancellationToken);
            var termsDtos = new List<GetTermDto>();

            foreach (var term in terms)
            {
                termsDtos.Add(new GetTermDto(term));
            }

            return termsDtos;
        }
        #endregion

        #region Notes
        public async Task<GetNotesDto?> GetNotesAsync(
            int id, CancellationToken cancellationToken)
        {
            var res = await _repo.GetNotesAsync(_userService.CurrentUserId, id, cancellationToken);
            return new GetNotesDto(res);
        }

        public async Task SetNotesAsync(
            int dictionaryId, PutNotesDto dto, CancellationToken cancellationToken)
        {
            await _repo.SetNotesAsync(
                _userService.CurrentUserId, dictionaryId, dto, cancellationToken);
            await _repo.SaveAsync(cancellationToken);
        }
        #endregion
    }
}
