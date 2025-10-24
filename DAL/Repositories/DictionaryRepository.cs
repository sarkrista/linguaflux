using DAL.DTO.Dictionary;
using DAL.Models;

namespace DAL.Repositories
{
    public class DictionaryRepository
    {
        private readonly GenericRepository<Dictionary, int> _genericRepo;

        public DictionaryRepository(AppDbContext db)
        {
            _genericRepo = new GenericRepository<Dictionary, int>(db);
        }

        public Task<Dictionary?> GetDictionaryAsync(int id) => _genericRepo.GetByIdAsync(id);
        public Task<List<Dictionary>> GetAllDictionaryAsync() => _genericRepo.GetAllAsync();
        public Task<Dictionary?> AddDictionaryAsync(Dictionary dictionary) => _genericRepo.AddAsync(dictionary);
        public Task<bool> UpdateDictionaryAsync(Dictionary dictionary) => _genericRepo.UpdateAsync(dictionary);
        public Task<bool> PatchDictionaryAsync(int id, PatchDictionaryDto dto) => _genericRepo.PatchAsync(id, dto);
        public Task<bool> DeleteDictionaryAsync(int id) => _genericRepo.DeleteAsync(id);
    }
}