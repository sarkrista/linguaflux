using AutoMapper;
using AutoMapper.QueryableExtensions;
using DAL.DTO.Dictionary;
using DAL.Models;
using DAL.Models.Domain;
using Microsoft.AspNetCore.JsonPatch;
using Microsoft.EntityFrameworkCore;

namespace DAL.Repositories
{
    public class DictionaryRepository
    {
        private readonly AppDbContext _context;
        private readonly GenericRepository<Dictionary, int> _genericRepo;
        private readonly IMapper _mapper;

        public DictionaryRepository(AppDbContext db, IMapper mapper)
        {
            _context = db;
            _genericRepo = new GenericRepository<Dictionary, int>(db, mapper);
            _mapper = mapper;
        }

        #region Generic repo implementation
        public async Task<Dictionary?> GetDictionaryAsync(int id, CancellationToken cancellationToken) =>
            await _genericRepo.GetByIdAsync(id, cancellationToken);
        public async Task PatchDictionaryAsync(
            int id, JsonPatchDocument<PatchDictionaryDto> patchDoc, CancellationToken cancellationToken) =>
            await _genericRepo.PatchAsync(id, patchDoc, cancellationToken, d => d.Terms);
        public async Task DeleteDictionaryAsync(int id, CancellationToken cancellationToken) =>
            await _genericRepo.DeleteAsync(id, cancellationToken);
        public async Task SaveAsync(CancellationToken cancellationToken) =>
            await _genericRepo.SaveAsync(cancellationToken);
        #endregion

        #region Dictionary data
        public async Task<GetDictionaryDto> GetDictionaryAsync(
            string userId, int id,
            CancellationToken cancellationToken)
        {
            return await _context.Dictionaries
                .Where(d => d.AuthorId == userId && d.Id == id)
                .ProjectTo<GetDictionaryDto>(_mapper.ConfigurationProvider)
                .FirstAsync(cancellationToken);
        }

        public async Task<List<GetDictionaryDto>> GetDictionariesAsync(
            string userId, int page, int size,
            CancellationToken cancellationToken)
        {
            var ownDictionaries = _context.Dictionaries
                .Where(d => d.AuthorId == userId);

            var subscribedDictionaries = _context.UserDictionarySubscriptions
                .Where(s => s.UserId == userId)
                .Select(s => s.Dictionary);

            var allDictionaries = ownDictionaries
                .Union(subscribedDictionaries);

            return await allDictionaries
                .Skip((page - 1) * size)
                .Take(size)
                .ProjectTo<GetDictionaryDto>(_mapper.ConfigurationProvider)
                .ToListAsync(cancellationToken);
        }

        public async Task<List<GetDictionaryDto>> GetDictionariesAsync(
            string userId,
            CancellationToken cancellationToken)
        {
            //return await _context.Dictionaries
            //	.Where(d => d.AuthorId == userId)
            //	.ProjectTo<GetDictionaryDto>(_mapper.ConfigurationProvider)
            //	.ToListAsync(cancellationToken);


            var ownDictionaries = _context.Dictionaries
                .Where(d => d.AuthorId == userId);

            var subscribedDictionaries = _context.UserDictionarySubscriptions
                .Where(s => s.UserId == userId)
                .Select(s => s.Dictionary);

            var allDictionaries = ownDictionaries
                .Union(subscribedDictionaries);

            return await allDictionaries
                .Where(d => d.AuthorId == userId)
                .ProjectTo<GetDictionaryDto>(_mapper.ConfigurationProvider)
                .ToListAsync(cancellationToken);
        }

        public async Task<List<GetDictionaryDto>> GetPublicDictionariesAsync(
            CancellationToken cancellationToken)
        {
            return await _context.Dictionaries
                .Where(d => d.IsPublic == true)
                .ProjectTo<GetDictionaryDto>(_mapper.ConfigurationProvider)
                .ToListAsync(cancellationToken);
        }

        public async Task<List<GetDictionaryDto>> GetPublicDictionariesAsync(
            string userId,
            CancellationToken cancellationToken)
        {
            var query = _context.Dictionaries
                .Where(d => d.IsPublic)
                .Select(d => new
                {
                    Dictionary = d,
                    Subscribed = d.UserDictionarySubscriptions
                                .Any(s => s.UserId == userId)
                });

            var result = await query
                .ProjectTo<GetDictionaryDto>(_mapper.ConfigurationProvider,
                    new { IsSubscribed = true })
                .ToListAsync(cancellationToken);

            return result;
        }

        public async Task<List<GetDictionaryDto>> GetPublicDictionariesAsync(
            int page, int size)
        {
            return _context.Dictionaries
                .Where(d => d.IsPublic == true)
                .ProjectTo<GetDictionaryDto>(_mapper.ConfigurationProvider)
                .Skip((page - 1) * size)
                .Take(size)
                .ToList();
        }

        public async Task<int> GetCountOfPublicDictionariesAsync(CancellationToken cancellationToken)
        {
            return await _context.Dictionaries
                .Where(d => d.IsPublic)
                .Select(d => d)
                .CountAsync(cancellationToken);
        }

        public async Task<int> GetCountOfDictionariesAsync(
            string userId,
            CancellationToken cancellationToken)
        {
            return await _context.Dictionaries
                .Where(d => d.AuthorId == userId)
                .CountAsync(cancellationToken);
        }

        public async Task<Dictionary?> AddDictionaryAsync(
            Dictionary dictionary, string userId,
            CancellationToken cancellationToken)
        {
            var entity = await _genericRepo.AddAsync(dictionary, cancellationToken);

            await _context.Notes
                .AddAsync(new Note()
                {
                    UserId = userId,
                    Dictionary = dictionary,
                    DictionaryId = dictionary.Id,
                    Content = ""
                });

            await _context.SaveChangesAsync(cancellationToken);
            return entity;
        }

        public async Task<bool> SubscribeOnDictionaryAsync(
            int id, string userId, CancellationToken cancellationToken)
        {
            await _context.UserDictionarySubscriptions
                .AddAsync(new DAL.Models.UserDictionarySubscription()
                {
                    UserId = userId,
                    DictionaryId = id
                });

            return await _context.SaveChangesAsync(cancellationToken) > 0;
        }

        public async Task<bool> UnsubscribeFromDictionaryAsync(
            int id, string userId, CancellationToken cancellationToken)
        {
            var record = await _context.UserDictionarySubscriptions
                .FindAsync(userId, id);

            if (record != null)
                _context.UserDictionarySubscriptions.Remove(record);

            return await _context.SaveChangesAsync(cancellationToken) > 0;
        }

        public async Task<int> GetSubscribersCountAsync(
            int id, CancellationToken cancellationToken)
        {
            return await _context.UserDictionarySubscriptions
                .CountAsync(s => s.DictionaryId == id);
        }
        #endregion

        #region Terms
        public async Task<List<Term>> GetTermsAsync(
            string userId, int dictionaryId,
            CancellationToken cancellationToken)
        {
            return await _context.Dictionaries
                .Where(d => (d.AuthorId == userId || d.IsPublic)
                    && d.Id == dictionaryId)
                .SelectMany(d => d.Terms)
                .ToListAsync(cancellationToken);
        }
        #endregion

        #region Notes
        public async Task<Note?> GetNotesAsync(
            string userId, int dictionaryId,
            CancellationToken cancellationToken)
        {
            return await _context.Dictionaries
                .Where(d => d.AuthorId == userId && d.Id == dictionaryId)
                .Select(d => d.Notes)
                .FirstAsync(cancellationToken);
        }

        public async Task SetNotesAsync(
            string userId, int dictionaryId, PutNotesDto dto)
        {
            var notes = _context.Notes
                .FirstOrDefault(n => n.UserId == userId && n.DictionaryId == dictionaryId);

            if (notes == null)
                return;

            notes.Content = dto.Content;
        }
        #endregion
    }
}