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
    public class PropertiesController : ControllerBase
    {
        private readonly AppDbContext _db;

        public PropertiesController(AppDbContext db)
        {
            _db = db;
        }

        private int GetUserId()
        {
            return int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Property>>> GetAll()
        {
            var userId = GetUserId();
            var properties = await _db.Properties
                .Where(p => p.UserId == userId)
                .OrderByDescending(p => p.Id)
                .ToListAsync();

            return Ok(properties);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Property>> GetById(int id)
        {
            var userId = GetUserId();
            var property = await _db.Properties
                .FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

            if (property == null)
                return NotFound(new { message = "Property not found." });

            return Ok(property);
        }

        [HttpPost]
        public async Task<ActionResult<Property>> Create(CreatePropertyDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Title) || string.IsNullOrWhiteSpace(dto.Address))
                return BadRequest(new { message = "Title and Address are required." });

            var property = new Property
            {
                Title = dto.Title,
                Address = dto.Address,
                Price = dto.Price,
                UserId = GetUserId()
            };

            _db.Properties.Add(property);
            await _db.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = property.Id }, property);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult> Update(int id, CreatePropertyDto dto)
        {
            var userId = GetUserId();
            var property = await _db.Properties
                .FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

            if (property == null)
                return NotFound(new { message = "Property not found." });

            property.Title = dto.Title;
            property.Address = dto.Address;
            property.Price = dto.Price;

            await _db.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(int id)
        {
            var userId = GetUserId();
            var property = await _db.Properties
                .FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

            if (property == null)
                return NotFound(new { message = "Property not found." });

            _db.Properties.Remove(property);
            await _db.SaveChangesAsync();

            return NoContent();
        }
    }
}
