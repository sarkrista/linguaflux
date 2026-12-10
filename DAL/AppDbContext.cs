using DAL.Interfaces;
using DAL.Models;
using DAL.Models.Domain;
using Microsoft.EntityFrameworkCore;

namespace DAL
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        { }

        public DbSet<User> Users { get; set; }
        public DbSet<UserData> UsersData { get; set; }
        public DbSet<UserDictionarySubscription> UserDictionarySubscriptions { get; set; }
        public DbSet<Dictionary> Dictionaries { get; set; }
        public DbSet<Note> Notes { get; set; }
        public DbSet<Term> Terms { get; set; }

        public override int SaveChanges()
        {
            SetUpdated();
            return base.SaveChanges();
        }

        public override Task<int> SaveChangesAsync(CancellationToken ct = default)
        {
            SetUpdated();
            return base.SaveChangesAsync(ct);
        }

        private void SetUpdated()
        {
            var entries = ChangeTracker.Entries<IUpdateable>()
                .Where(e => e.State == EntityState.Added || e.State == EntityState.Modified);

            foreach (var entry in entries)
                entry.Entity.Updated = DateTime.UtcNow;
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Note>()
                .HasKey(n => new { n.UserId, n.DictionaryId });

            modelBuilder.Entity<UserDictionarySubscription>()
                .HasKey(ud => new { ud.UserId, ud.DictionaryId });

            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(u => u.Id);
                entity.ToView("AspNetUsers");
            });

            base.OnModelCreating(modelBuilder);
        }
    }
}
