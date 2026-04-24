namespace CrmApi.Models
{

    public class Property
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public decimal Price { get; set; }

        public int UserId { get; set; }
        public User? User { get; set; }

        public List<Client> Clients { get; set; } = new();
    }
}