using DAL.Models;
using Microsoft.EntityFrameworkCore;
using System.Linq.Expressions;

namespace DAL.Repositories
{
    public class GenericRepository<TEntity, TKey> where TEntity : class
    {
        private readonly DbContext _context;
        private readonly DbSet<TEntity> _dbSet;

        public GenericRepository(DbContext context)
        {
            _context = context;
            _dbSet = _context.Set<TEntity>();
        }

        public async Task<TEntity?> GetByIdAsync(TKey id)
        {
            return await _dbSet.FindAsync(id);
        }

        public async Task<List<TEntity>> GetAllAsync()
        {
            return await _dbSet.ToListAsync();
        }

        public async Task<List<TEntity>> GetFilteredAsync(Expression<Func<TEntity, bool>> predicate)
        {
            return await _dbSet.Where(predicate).ToListAsync();
        }

        public async Task<TEntity?> AddAsync(TEntity entity)
        {
            _dbSet.Add(entity);
            var affected = await _context.SaveChangesAsync();
            return affected > 0 ? entity : null;
        }

        public async Task<bool> UpdateAsync(TEntity entity)
        {
            _dbSet.Update(entity);
            var affected = await _context.SaveChangesAsync();
            return affected > 0;
        }

        public async Task<bool> PatchAsync<TDto>(TKey id, TDto dto)
        {
            var entity = await _dbSet.FindAsync(id);
            PatchEntity(entity, dto);

            var affected = await _context.SaveChangesAsync();
            return affected > 0;
        }

        public async Task<bool> DeleteAsync(TKey key)
        {
            _dbSet.Remove(await _dbSet.FindAsync(key));
            var affected = await _context.SaveChangesAsync();
            return affected > 0;
        }

        private void PatchEntity<T1, T2>(T1 entity, T2 dto)
        {
            var entityType = typeof(UserData);
            var dtoType = dto.GetType();

            var dtoProps = dtoType.GetProperties();
            foreach (var dtoProp in dtoProps)
            {
                var value = dtoProp.GetValue(dto);
                if (value == null)
                    continue;

                var entityProp = entityType.GetProperty(dtoProp.Name);
                if (entityProp == null)
                    continue;

                entityProp.SetValue(entity, value);
            }
        }
    }
}
