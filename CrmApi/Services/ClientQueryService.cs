using CrmApi.Data;
using CrmApi.DTOs;
using Microsoft.EntityFrameworkCore;

namespace CrmApi.Services
{
    public class ClientQueryService
    {
        private readonly AppDbContext _db;

        public ClientQueryService(AppDbContext db)
        {
            _db = db;
        }

        public async Task<PagedClientsDto> GetPagedAsync(int userId, int page, int pageSize)
        {
            page = Math.Max(page, 1);
            pageSize = Math.Clamp(pageSize, 1, 100);

            var query = BuildUserClientsQuery(userId);
            var totalCount = await query.CountAsync();

            var clients = await query
                .OrderByDescending(c => c.Id)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return new PagedClientsDto
            {
                Items = clients,
                Page = page,
                PageSize = pageSize,
                TotalCount = totalCount,
                TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize)
            };
        }

        public Task<ClientListItemDto?> GetByIdAsync(int userId, int clientId)
        {
            return BuildUserClientsQuery(userId)
                .FirstOrDefaultAsync(c => c.Id == clientId);
        }

        private IQueryable<ClientListItemDto> BuildUserClientsQuery(int userId)
        {
            return _db.Clients
                .Where(c => c.UserId == userId)
                .Select(c => new ClientListItemDto
                {
                    Id = c.Id,
                    Name = c.Name,
                    Email = c.Email,
                    Phone = c.Phone,
                    PropertyId = c.PropertyId,
                    PropertyTitle = c.Property != null ? c.Property.Title : null
                });
        }
    }
}
