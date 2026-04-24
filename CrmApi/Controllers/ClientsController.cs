using System.Security.Claims;
using CrmApi.Data;
using CrmApi.DTOs;
using CrmApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CrmApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ClientsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public ClientsController(AppDbContext db)
        {
            _db = db;
        }

        private int GetUserId()
        {
            return int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        }

        [HttpGet]
        public async Task<ActionResult<object>> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        {
            var userId = GetUserId();
            page = Math.Max(page, 1);
            pageSize = Math.Clamp(pageSize, 1, 100);

            var query = _db.Clients
                .Where(c => c.UserId == userId)
                .Select(c => new
                {
                    c.Id,
                    c.Name,
                    c.Email,
                    c.Phone,
                    c.PropertyId,
                    PropertyTitle = c.Property!.Title
                });

            var totalCount = await query.CountAsync();
            var clients = await query
                .OrderByDescending(c => c.Id)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return Ok(new
            {
                Items = clients,
                Page = page,
                PageSize = pageSize,
                TotalCount = totalCount,
                TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize)
            });
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Client>> GetById(int id)
        {
            var userId = GetUserId();

            var client = await _db.Clients.Where(c => c.Id == id && c.UserId == userId)
                .Select(c => new
                {
                    c.Id,
                    c.Name,
                    c.Email,
                    c.Phone,
                    c.PropertyId,
                    PropertyTitle = c.Property!.Title
                })
                .FirstOrDefaultAsync();

            if (client == null)
                return NotFound(new { message = "Client not found." });

            return Ok(client);
        }

        [HttpPost]
        public async Task<ActionResult<Client>> Create(CreateClientDto dto)
        {
            var userId = GetUserId();

            var property = await _db.Properties
                .FirstOrDefaultAsync(p => p.Id == dto.PropertyId && p.UserId == userId);

            if (property == null)
                return BadRequest(new { message = "Invalid property." });

            var client = new Client
            {
                Name = dto.Name,
                Email = dto.Email,
                Phone = dto.Phone,
                PropertyId = dto.PropertyId,
                UserId = userId
            };

            _db.Clients.Add(client);
            await _db.SaveChangesAsync();

            var createdClient = new
            {
                client.Id,
                client.Name,
                client.Email,
                client.Phone,
                client.PropertyId,
                PropertyTitle = property.Title
            };

            return CreatedAtAction(nameof(GetById), new { id = client.Id }, createdClient);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult> Update(int id, CreateClientDto dto)
        {
            var userId = GetUserId();

            var client = await _db.Clients
                .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);

            if (client == null)
                return NotFound(new { message = "Client not found." });

            var property = await _db.Properties
                .FirstOrDefaultAsync(p => p.Id == dto.PropertyId && p.UserId == userId);

            if (property == null)
                return BadRequest(new { message = "Invalid property." });

            client.Name = dto.Name;
            client.Email = dto.Email;
            client.Phone = dto.Phone;
            client.PropertyId = dto.PropertyId;

            await _db.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(int id)
        {
            var userId = GetUserId();

            var client = await _db.Clients
                .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);

            if (client == null)
                return NotFound(new { message = "Client not found." });

            _db.Clients.Remove(client);
            await _db.SaveChangesAsync();

            return NoContent();
        }
    }
}
