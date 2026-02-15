namespace DAL.Interfaces
{
    public interface IUserService
    {
        public string? CurrentUserId { get; set; }
        public string? CurrentUserName { get; set; }

        public Task<string?> GetUserNameByIdAsync(string userId);
        public Task<Dictionary<string, string>> GetUsernamesByIdsAsync(IEnumerable<string> userIds);
    }
}
