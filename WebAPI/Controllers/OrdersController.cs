using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using WebAPI.DTOs.Orders;
using WebAPI.Models.Enums;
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
    [Authorize(Roles = "Teller,Admin")]
    public async Task<ActionResult<IEnumerable<OrderDto>>> GetAll()
    {
        var orders = await _orderService.GetAllAsync();

        return Ok(orders);
    }

    [HttpGet("my-orders")]
    [Authorize(Roles = "Customer")]
    public async Task<ActionResult<IEnumerable<OrderDto>>> GetMyOrders()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        var orders = await _orderService.GetMyOrdersAsync(userId);

        return Ok(orders);
    }

    [HttpGet("{id:int}")]
    [Authorize]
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
    [Authorize]
    public async Task<ActionResult<OrderDto>> GetByOrderNumber(
    string orderNumber)
    {
        var userId = User.IsInRole("Customer")
            ? User.FindFirstValue(ClaimTypes.NameIdentifier)
            : null;

        var order = await _orderService.GetByOrderNumberAsync(
            orderNumber,
            userId);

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
    [Authorize(Roles = "Customer,Teller,Admin")]
    public async Task<ActionResult<OrderDto>> Create(CreateOrderDto dto)
    {
        var userId = User.IsInRole("Customer")
            ? User.FindFirstValue(ClaimTypes.NameIdentifier)
            : null;

        if (User.IsInRole("Customer") &&
    !Enum.IsDefined(typeof(OrderType), dto.OrderType))
        {
            return BadRequest(new
            {
                message = "Invalid order type."
            });
        }

        var order = await _orderService.CreateAsync(dto, userId);

        if (order is null)
        {
            return BadRequest(new
            {
                message = "Unable to create the order. " +
                          "Check the menu items and their availability."
            });
        }

        return CreatedAtAction(nameof(GetById), new { id = order.OrderId }, order);
    }

    [HttpPatch("{id:int}/status")]
    [Authorize(Roles = "Teller,Admin")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] string status)
    {
        var updated = await _orderService.UpdateStatusAsync(id, status);

        if (!updated)
        {
            return BadRequest(new { message = "Order not found or invalid status." });
        }

        return NoContent();
    }

    [HttpPost("{id:int}/cancel")]
    [Authorize]
    public async Task<IActionResult> Cancel(int id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isStaff = User.IsInRole("Teller") || User.IsInRole("Admin");

        var cancelled = await _orderService.CancelAsync(
            id,
            isStaff ? null : userId);

        if (!cancelled)
        {
            return BadRequest(new
            {
                message = "Order cannot be cancelled or you do not have permission."
            });
        }

        return NoContent();
    }
}