namespace CrmApi.Models
{
    public class Client
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;

        public int PropertyId { get; set; }
        public Property? Property { get; set; }

        public int UserId { get; set; }
        public User? User { get; set; }
    }
}