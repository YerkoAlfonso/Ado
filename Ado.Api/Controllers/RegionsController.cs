using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Ado.Api.Data;
using Ado.Api.Models;

namespace Ado.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class RegionsController : ControllerBase
{
    private readonly AppDbContext _context;

    public RegionsController(AppDbContext context) => _context = context;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var regions = await _context.Regions
            .OrderBy(r => r.Code)
            .Select(r => new { r.Id, r.Code, r.Name })
            .ToListAsync();
        return Ok(regions);
    }

    [HttpGet("{id}/comunas")]
    public async Task<IActionResult> GetComunas(Guid id)
    {
        var comunas = await _context.Comunas
            .Where(c => c.RegionId == id)
            .OrderBy(c => c.Name)
            .Select(c => new { c.Id, c.Name })
            .ToListAsync();
        return Ok(comunas);
    }
}
