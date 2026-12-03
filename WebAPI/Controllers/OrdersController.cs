using Microsoft.AspNetCore.Mvc;
using WebAPI.DTOs.Orders;
using WebAPI.Services.Interfaces;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<OrderDto>>> GetAll()
    {
        var orders = await _orderService.GetAllAsync();

        return Ok(orders);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrderDto>> GetById(int id)
    {
        var order = await _orderService.GetByIdAsync(id);

        if (order is null)
        {
            return NotFound(new
            {
                message = "Order not found."
            });
        }

        return Ok(order);
    }

    [HttpGet("number/{orderNumber}")]
    public async Task<ActionResult<OrderDto>> GetByOrderNumber(
    string orderNumber)
    {
        var order = await _orderService.GetByOrderNumberAsync(orderNumber);

        if (order is null)
        {
            return NotFound(new
            {
                message = "Order not found."
            });
        }

        return Ok(order);
    }

    [HttpPost]
    public async Task<ActionResult<OrderDto>> Create(
        CreateOrderDto dto)
    {
        var order = await _orderService.CreateAsync(dto);

        if (order is null)
        {
            return BadRequest(new
            {
                message = "Unable to create the order. " +
                          "Check the menu items and their availability."
            });
        }

        return CreatedAtAction(
            nameof(GetById),
            new { id = order.OrderId },
            order);
    }

    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(
        int id,
        [FromBody] string status)
    {
        var updated = await _orderService.UpdateStatusAsync(
            id,
            status);

        if (!updated)
        {
            return BadRequest(new
            {
                message = "Order not found or invalid status."
            });
        }

        return NoContent();
    }

    [HttpPost("{id:int}/cancel")]
    public async Task<IActionResult> Cancel(int id)
    {
        var cancelled = await _orderService.CancelAsync(id);

        if (!cancelled)
        {
            return BadRequest(new
            {
                message = "Order cannot be cancelled."
            });
        }

        return NoContent();
    }
}