using AutoMapper;
using DAL.Interfaces;
using Microsoft.AspNetCore.JsonPatch;
using Microsoft.EntityFrameworkCore;
using System.Linq.Expressions;

namespace DAL.Repositories
{
    public class GenericRepository<TEntity, TKey> where TEntity : class
    {
        private readonly DbContext _context;
        private readonly DbSet<TEntity> _dbSet;
        private readonly IMapper _mapper;

        public GenericRepository(DbContext context, IMapper mapper)
        {
            _context = context;
            _dbSet = _context.Set<TEntity>();
            _mapper = mapper;
        }

        public async Task<TEntity?> GetByIdAsync(
            TKey id,
            CancellationToken cancellationToken)
        {
            return await _dbSet.FindAsync(id, cancellationToken);
        }

        public async Task<List<TEntity>> GetAllAsync(
            CancellationToken cancellationToken)
        {
            return await _dbSet.ToListAsync(cancellationToken);
        }

        public async Task<List<TEntity>> GetAllAsync(
            int page, int size,
            CancellationToken cancellationToken)
        {
            return await _dbSet
                .Skip((page * size) - 1)
                .Take(size)
                .ToListAsync(cancellationToken);
        }

        public async Task<List<TEntity>> GetFilteredAsync(
            Expression<Func<TEntity, bool>> predicate,
            CancellationToken cancellationToken
            )
        {
            return await _dbSet
                .Where(predicate)
                .ToListAsync(cancellationToken);
        }

        public async Task<TEntity?> AddAsync(
            TEntity entity,
            CancellationToken cancellationToken)
        {
            return (await _dbSet.AddAsync(entity, cancellationToken))
                .Entity;
        }

        public Task UpdateAsync(TEntity entity)
        {
            _dbSet.Update(entity);
            return Task.CompletedTask;
        }

        public async Task PatchAsync<TDto>(
            TKey id,
            JsonPatchDocument<TDto> patchDoc,
            CancellationToken cancellationToken,
            params Expression<Func<TEntity, object>>[] includes) where TDto : class
        {
            IQueryable<TEntity> query = _dbSet;

            foreach (var include in includes)
            {
                query = query.Include(include);
            }

            var entity = await query.FirstOrDefaultAsync(
                e => EF.Property<object>(e, "Id").Equals(id), cancellationToken);

            if (entity is null)
                return;

            var dto = _mapper.Map<TDto>(entity);

            patchDoc.ApplyTo(dto);

            if (entity is IUpdateable updateableEntity)
                updateableEntity.Updated = DateTime.UtcNow;

            _mapper.Map(dto, entity);
        }

        public async Task DeleteAsync(
            TKey key,
            CancellationToken cancellationToken)
        {
            var entity = await _dbSet.FindAsync(key, cancellationToken);
            if (entity is not null)
                _dbSet.Remove(entity);
        }

        public async Task SaveAsync(CancellationToken cancellationToken)
        {
            await _context.SaveChangesAsync(cancellationToken);
        }

        [Obsolete]
        private void PatchEntity<T1, T2>(T1 entity, T2 dto)
        {
            var entityType = entity.GetType();
            var dtoType = dto.GetType();

            foreach (var dtoProp in dtoType.GetProperties())
            {
                var entityProp = entityType.GetProperty(dtoProp.Name);
                if (entityProp == null)
                    continue;

                var value = dtoProp.GetValue(dto);

                var type = entityProp.PropertyType;
                var isNullable = !type.IsValueType || Nullable.GetUnderlyingType(type) != null;

                if (value == null && !isNullable)
                    continue;

                entityProp.SetValue(entity, value);
            }
        }
    }
}
