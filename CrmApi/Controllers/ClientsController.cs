using System.Security.Claims;
using CrmApi.Data;
using CrmApi.DTOs;
using CrmApi.Models;
using CrmApi.Services;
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
        private readonly ClientQueryService _clientQueryService;

        public ClientsController(AppDbContext db, ClientQueryService clientQueryService)
        {
            _db = db;
            _clientQueryService = clientQueryService;
        }

        private int GetUserId()
        {
            return int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        }

        [HttpGet]
        public async Task<ActionResult<PagedClientsDto>> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        {
            var userId = GetUserId();
            var result = await _clientQueryService.GetPagedAsync(userId, page, pageSize);
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ClientListItemDto>> GetById(int id)
        {
            var userId = GetUserId();

            var client = await _clientQueryService.GetByIdAsync(userId, id);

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

            var createdClient = new ClientListItemDto
            {
                Id = client.Id,
                Name = client.Name,
                Email = client.Email,
                Phone = client.Phone,
                PropertyId = client.PropertyId,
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
