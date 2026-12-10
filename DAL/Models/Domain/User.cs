namespace DAL.Models.Domain
{
    public class User
    {
        public required string Id { get; set; }
        public required string UserName { get; set; }
        public required string Email { get; set; }
    }
}
