namespace Cars.Domain;

public class Equipment
{
    public int Id { get; set; }
    public string Name { get; set; } = "";

    public List<Car> Cars { get; set; } = [];
}
